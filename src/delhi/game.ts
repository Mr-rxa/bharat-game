import stoneUrl from './plastered_wall_02.webp'
import { cockpit } from './cockpit'
import * as T from 'three'
import { sound } from '../audio'
import { kinds, reactions } from '../audio/reactions'
import { monsoon, climate, surfaces } from '../weather'
import { step, dist, offset, delta } from '../core/math'
import { detailRange } from '../core/model'
import { controller } from '../player/controller'
import { box } from '../core/contact'
import { enforcement, verge } from './roads'
import { patrol } from '../police'
import { prefs, write, key } from '../save'
import { initial } from '../missions/story'
import { $ } from '../ui/hud'
import { input } from '../ui/input'
import { dialogs } from '../ui/dialogs'
import leafUrl from './neem.webp'
import facadeUrl from './facades.webp'
import { buildCity } from './world'
import { duel } from './duel'
import { finish } from './finish'
import { brawl } from './brawl'
import { streetscape, trafficColors, trafficKinds, trafficBox } from './traffic'
import { nearest, route, spots, toGeo, streetView } from './network'
import { dashboard } from './hud'
import { career, jobs } from './jobs'
export async function start(
  settings: ReturnType<typeof prefs>,
  audio: ReturnType<typeof sound>,
  _resume: boolean,
) {
  const loader = new T.TextureLoader()
  const [maps, facades, leafMap, stone] = await Promise.all([
    surfaces(),
    loader.loadAsync(facadeUrl),
    loader.loadAsync(leafUrl),
    loader.loadAsync(stoneUrl),
  ])
  const canvas = $('game') as HTMLCanvasElement
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: settings.quality === 2,
    powerPreference: 'high-performance',
  })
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

  const {
      ground,
      walls,
      fixtures,
      lanterns,
      flag,
      atlas: cityTexture,
    } = buildCity(scene, facades, leafMap, stone),
    lod = detailRange(scene)
  const player = await controller(scene, walls, true, fixtures),
    { c, pos, rides } = player
  const police = patrol(
      scene,
      walls,
      (a, b) => route(a, b, true),
      (p) => nearest(p),
    ),
    road = streetscape(scene, player.near)
  const weather = climate(scene, sun, hemi, ground, renderer, maps)
  const game = career(),
    { profile, mission } = game
  rides.forEach((r, i) => (r.state.wear = profile.wear[i]))
  const save = () => {
    profile.wear = rides.map((r) => r.state.wear)
    return game.save()
  }
  const nearby = () =>
    road.cars
      .filter((v) => !v.hidden && v.speed < 9 && dist(pos, v) < 4.65)
      .sort(
        (a, b) =>
          Number(b.unlocked) - Number(a.unlocked) ||
          Number(b.held) - Number(a.held) ||
          dist(pos, a) - dist(pos, b),
      )[0]
  const hud = dashboard(scene, player, settings, game),
    { h, tell } = hud
  const fx = reactions(settings, (s) => hud.banner('quote', s))
  const fight = brawl(scene, walls, player, game, hud, audio, fx, road, () => {
    const level = police.h.level
    if (!level) police.h.grace = 0
    police.offense(player)
    if (police.h.level > level) signal = 2.5
  })
  function toggleFight(arena = false) {
    if (fight.state.active) {
      fight.clear()
      tell(h('Left the fight', 'लड़ाई छोड़ दी'))
      return
    }
    if (race.state.active || mission.id >= 0 || (arena && police.h.level)) {
      tell(h('Finish your event or lose the patrol first.', 'पहले इवेंट पूरा करें या पुलिस से बचें।'))
      return
    }
    if (!playing) play()
    fight.start(arena)
  }
  const race = duel(scene, player, game, hud, audio, fx)
  const interior = cockpit(scene, player, renderer)
  const polish = finish(scene, player, road, lanterns, maps.sky, cityTexture)
  const debug = import.meta.env.DEV && location.search.includes('delhiqa')
  let time = 0,
    sky = 0,
    playing = false,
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
    document.documentElement.lang = settings.lang ? 'hi' : 'en'
    audio.volume()
    if (!playing && document.getElementById('hud')?.hidden) renderer.render(scene, camera)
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
        const beside = offset(offset(here, a, -7 - 5 * rides.indexOf(o)), a + Math.PI / 2, 4)
        const q = verge(beside, 2.6) ?? beside
        o.p.set(q.x, 0, q.z)
        o.group.rotation.y = o.state.heading = a
      }
    player.interact(i)
    profile.ride = i
    save()
    return true
  }
  function depot() {
    race.stop()
    fight.clear()
    const n = spots[profile.base].point,
      a = n.links.find((l) => l.legal)?.angle ?? n.links[0].angle
    game.mark()
    police.clear()
    c.mounted = -1
    for (const [i, o] of rides.entries()) {
      const shoulder = offset(offset(n, a, -9 - 6 * i), a + Math.PI / 2, 6)
      const p = verge(shoulder, 2.6) ?? shoulder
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
    turn = 0
    boosting = false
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
  const wraps = [
    { name: ['Factory', 'असली रंग'], unlocked: () => true, color: '' },
    {
      name: ['Sunset gold', 'सुनहरा'],
      unlocked: () => profile.lap > 0,
      color: '#f4a01c',
      goal: ['Win a duel', 'रेस जीतें'],
    },
    {
      name: ['Rani pink', 'रानी गुलाबी'],
      unlocked: () => profile.winsFight > 0,
      color: '#db2163',
      goal: ['Win a fight', 'लड़ाई जीतें'],
    },
    {
      name: ['Jade green', 'हरा'],
      unlocked: () => profile.visits === 2047,
      color: '#09a381',
      goal: ['Visit 11 places', '11 स्थान घूमें'],
    },
  ]
  const panels = rides.map((o, i) => {
    const attr = o.mesh.geometry.getAttribute('color')
    const stock = new T.Color(['#eb4523', '#118861', '#e2dbc7', '#124589', '#cf3722', '#eb4523'][i])
    const ids = Array.from({ length: attr.count }, (_, k) => k).filter(
      (k) =>
        Math.abs(attr.getX(k) - stock.r) +
          Math.abs(attr.getY(k) - stock.g) +
          Math.abs(attr.getZ(k) - stock.b) <
        0.0001,
    )
    return { stock, attr, ids, coat: stock.clone() }
  })
  function repaint(i: number) {
    if (!wraps[i].unlocked()) i = 0
    profile.wrap = i
    for (const { stock, attr, ids, coat } of panels.slice(2, 5)) {
      const col = i ? new T.Color(wraps[i].color) : stock
      coat.copy(col)
      ids.forEach((k) => attr.setXYZ(k, col.r, col.g, col.b))
      attr.needsUpdate = true
    }
    save()
  }
  repaint(profile.wrap)
  function paints() {
    open(
      h('Car colours', 'कार के रंग'),
      '<p>' + h('Applies to both SUVs and the sedan.', 'दोनों एसयूवी और सेडान पर लागू।') + '</p>',
    )
    wraps.forEach((w, i) => {
      const label = w.name[settings.lang] + (i === profile.wrap ? ' ✓' : '')
      const el = button(
        `<div>${label}<span>${w.unlocked() ? '' : w.goal?.[settings.lang]}</span></div><i style="width:48px;height:23px;border-radius:6px;background:${w.color || 'linear-gradient(105deg,#fff,#214e88,#cf3722)'}"></i>`,
        () => {
          repaint(i)
          play()
        },
      )
      el.disabled = !w.unlocked()
    })
    button(h('Back', 'वापस'), garage, true)
  }
  function garage() {
    if (fight.state.active || race.state.active) {
      play()
      tell(
        race.state.active
          ? h('Retire from the race to change rides', 'गाड़ी बदलने से पहले रेस छोड़ें')
          : h('Leave the fight to change rides', 'पहले लड़ाई छोड़ें'),
      )
      return
    }
    open(
      h('Garage', 'गैराज') + '  ·  ₹' + profile.cash,
      `<p>${h('Park before changing rides. Upgrades improve every engine.', 'गाड़ी बदलने से पहले रुकें। सुधार सभी इंजन पर लागू होगा।')}</p>`,
    )
    rides.forEach((r, i) =>
      button(
        [
          ['City scooter', 'स्कूटर'],
          ['Delhi auto', 'दिल्ली ऑटो'],
          ['Highway SUV', 'एसयूवी'],
          ['Dilli LX · Sedan', 'दिल्ली एलएक्स · सेडान'],
          ['Aravali 4×4 · SUV', 'अरावली 4×4'],
          ['Deccan 350 · Motorcycle', 'दक्कन 350 · मोटरसाइकिल'],
        ][i][settings.lang] +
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
    button(
      h('Car colours', 'कार के रंग') + '  ·  ' + wraps.filter((w) => w.unlocked()).length + '/4',
      paints,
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
      save()
      garage()
    }).disabled = profile.cash < 100 || !rides.some((v) => v.state.wear)
    back()
  }
  function soundboard() {
    const el = open(
      h('Meme reactions', 'मीम संवाद'),
      `<p>${h('Hindi by Sonali Ekka, from Do Sakhiyan on LibriVox. 18+ includes strong language on crashes and losses. Choose Clean to disable it or add personal clips. Up to 2 MB and 8 seconds.', 'लिब्रीवॉक्स पर दो सखियाँ से सोनाली एक्का की आवाज़। 18+ में गालियाँ हैं। इनसे बचने के लिए साफ़ चुनें। अधिकतम 2 MB, पहले 8 सेकंड।')}</p>`,
    )
    const opts = [
      h('Off', 'बंद'),
      h('Clean', 'साफ़'),
      h('18+ Custom clips + strong language', '18+ गालियाँ और अपनी आवाज़'),
    ]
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
      row.innerHTML = `<button>▶  ${h(kind, ['टक्कर', 'जीत', 'हार', 'पुलिस', 'शुरुआत', 'पहला वार', 'चालक हारा', 'नाइट्रो', 'अंतिम द्वार'][i])}</button>${settings.reactions === 2 ? '<label>+ MP3<input type="file" accept="audio/*"></label>' : ''}${fx.custom.urls.has(i) ? '<button>×</button>' : ''}`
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
    const busy = mission.id >= 0 || race.state.active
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
        if (race.state.active) race.stop()
        game.mark()
        play()
      })
  }
  function board() {
    if (fight.state.active) return
    open(h('Street events', 'इवेंट') + '  ·  ' + profile.wins)
    if (race.state.active) {
      button(h('Retire from race', 'रेस छोड़ें'), () => {
        race.stop()
        play()
      })
      button(h('Resume', 'जारी रखें'), play, true)
      return
    }
    if (mission.id < 0) {
      button(
        `<div>${h('Ring duel', 'सर्कल मुकाबला')}<span>${h('Beat the rival through 12 gates on Inner Circle', 'इनर सर्कल के 12 द्वार पार करें')}${profile.lap ? ' · ' + profile.lap.toFixed(1) + 's' : ''}</span></div><strong>₹1,100</strong>`,
        () => {
          if (police.h.level) {
            play()
            tell(h('Lose the patrol first', 'पहले पुलिस से बचें'))
            return
          }
          if (!player.ride()) mount(profile.ride)
          for (const o of rides)
            if (o !== player.ride() && Math.abs(Math.hypot(o.p.x - 19, o.p.z - 9) - 125) < 13) {
              const a = Math.atan2(o.p.x - 19, o.p.z - 9)
              o.p.set(19 + Math.sin(a) * 139, 0, 9 + Math.cos(a) * 139)
            }
          race.start()
          play()
        },
      ).id = 'duel'
      button(
        `<div>${h('Arena', 'अखाड़ा')}<span>${h('3 rounds  ·  5 weapons', 'तीन दौर  ·  पाँच हथियार')}<br>${profile.winsFight} KO wins  ·  ×${profile.bestCombo}</span></div><strong>₹600+</strong>`,
        () => {
          play()
          toggleFight(true)
        },
      ).id = 'arena'
      button(h('Change ride', 'गाड़ी बदलें'), garage)
    }
    if (mission.id >= 0)
      button(h('Cancel current job', 'काम रद्द करें'), () => {
        if (race.state.active) race.stop()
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
    if (fight.state.active)
      button(h('Leave fight', 'लड़ाई छोड़ें'), () => {
        fight.clear()
        play()
      })
    else button(h('Street events', 'इवेंट'), board)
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
    if (fight.state.arena || race.state.active) return
    const car = nearby()
    if (!player.ride() && car && mission.id < 0) {
      if (!car.unlocked) {
        fight.challenge(car)
        return
      }
      fight.clear()
      const id = car.slot % trafficKinds.length
      const kind = rides.findIndex((r) => r.state.kind === trafficKinds[id])
      player.warp(car, car.yaw)
      car.x = car.z = 9999
      car.unlocked = car.held = false
      mount(kind)
      const { attr, ids, coat } = panels[kind]
      coat.set(trafficColors[id])
      ids.forEach((k) => attr.setXYZ(k, coat.r, coat.g, coat.b))
      attr.needsUpdate = true
      tell(h('Vehicle taken', 'गाड़ी ले ली'))
      return
    }
    if (fight.state.active) fight.clear()
    if (!player.ride() && player.nearest(pos) < 0) garage()
    else if (!player.interact()) tell(h('Stop to get out', 'उतरने के लिए रुकें'))
    else if (player.ride()) {
      profile.ride = c.mounted
      save()
    }
  }
  const keys = input(player, settings, () => playing, pause, enter, audio.horn)
  const cameraMode = () => {
    if (fight.state.active) return
    c.first = !c.first
    c.yaw = c.heading
    c.pitch = c.first ? 0.206 : 0.174
  }
  $('fight').onclick = () => toggleFight()
  $('weapon').onclick = () => fight.change()
  $('attack').addEventListener('pointerdown', fight.tap)
  $('camera').onclick = cameraMode
  $('mission').onclick = $('map').onclick = atlas
  $('jobs').onclick = board
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return
    if (!playing) {
      if (e.code === 'KeyM' && $('atlas')) play()
      return
    }
    if (e.code === 'KeyF') toggleFight()
    const slot = /^Digit([1-5])$/.exec(e.code)
    if (!fight.state.active && !player.ride() && (slot || e.code === 'KeyX' || e.code === 'KeyQ'))
      toggleFight()
    if (slot) fight.change(Number(slot[1]) - 1)
    if (e.code === 'KeyQ') fight.change()
    if (e.code === 'KeyX' && fight.state.active) fight.tap()
    if (e.code === 'KeyV') cameraMode()
    if (e.code === 'KeyM') atlas()
    if (e.code === 'KeyJ') board()
    if (e.code === 'KeyG') garage()
  })
  window.onblur = () => {
    if (playing && !debug) pause()
  }
  window.onresize = () => {
    keys.release()
    boosting = false
    apply()
    if (debug && playing) render(0.1)
  }
  window.onpagehide = save
  // Reward a controlled drift when the rider straightens out without an impact.
  let slide = 0,
    settled = 0
  let turn = 0,
    boost = 100,
    boosting = false
  const throttle = () => {
    if (boost > 6 && player.ride()) boosting = true
  }
  $('nitro').onpointerdown = (e) => {
    $('nitro').setPointerCapture(e.pointerId)
    throttle()
  }
  $('nitro').onlostpointercapture = () => (boosting = false)
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyN' && !e.repeat && playing) throttle()
  })
  window.addEventListener('keyup', (e) => {
    if (e.code === 'KeyN') boosting = false
  })
  $('speed').onclick = audio.horn
  const checkRules = enforcement()
  function tick() {
    if (!playing) return
    const k = keys.read()
    if (!player.ride()) boosting = false
    const countdown = race.state.active && race.state.time < 0
    turn += (k.side - turn) * (k.side ? 0.24 : 0.4)
    if (boosting && player.ride() && !countdown) {
      boost = Math.max(0, boost - step * 28)
      if (!boost) boosting = false
    } else boost = Math.min(100, boost + step * 4)
    if (!c.turbo && boosting && player.ride() && !countdown) fx.play(7)
    c.turbo = boosting && !!player.ride() && !countdown
    const wasRacing = race.state.active
    road.racing(wasRacing)
    const nose = () => offset(pos, c.heading, player.bounds().l)
    const prev = nose()
    const traffic = () => road.cars.filter((v) => !v.hidden).map(trafficBox)
    const obstacles = [...traffic(), ...police.boxes()]
    if (wasRacing && race.state.time > 0)
      obstacles.push(box(race.rival.position, race.rival.rotation.y, 'sedan'))
    player.move(
      countdown ? 0 : c.turbo ? 1 : k.up,
      player.ride() ? turn : k.side,
      k.fast,
      k.jump,
      monsoon(sky),
      obstacles,
    )
    race.tick()
    fight.tick(k.fire, k.guard)
    time += step
    sky += step
    signal -= step
    const parked = player.parked()
    road.update(
      time,
      pos,
      [player.bounds(), ...parked, ...police.boxes(), ...fight.bodies()],
      c.speed,
      wasRacing,
    )
    const violation = checkRules(prev, nose(), c.speed, time, road.lights, !!player.ride() && !wasRacing)
    if (violation) {
      const red = violation === 'red'
      const amount = Math.min(profile.cash, red ? 150 : violation === 'wrong' ? 100 : 75)
      profile.cash -= amount
      save()
      tell(
        (red
          ? h('Red light', 'लाल बत्ती')
          : violation === 'wrong'
            ? h('Wrong way', 'गलत दिशा')
            : h('Speeding · 70 km/h limit', 'गति सीमा 70 किमी/घं')) +
          '  −₹' +
          amount,
        3400,
      )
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
      save()
      audio.hit()
      fx.play(0)
      shake = 0.28
    }
    shake = Math.max(0, shake - step)
    const old = police.h.level
    const result = wasRacing ? '' : police.update(player, time, [...parked, ...traffic()])
    if (old < police.h.level) signal = 2.5
    if (signal > 0 && signal <= step && police.h.level) fx.play(3)
    if (result === 'fine') {
      if (fight.state.active) fight.clear()
      profile.cash = Math.max(0, profile.cash - 100)
      tell(h('Caught  ·  Fine up to ₹100', 'पकड़े गए  ·  जुर्माना ₹100 तक'))
      fx.play(2)
      save()
    }
    if (result === 'escape') {
      tell(h('Patrol lost', 'पुलिस से बच गए'))
      fx.play(1)
    }
    const visited = wasRacing ? -1 : game.visit(pos)
    if (visited > 0) tell(spots[visited].name[settings.lang] + '  +₹75')
    const event = wasRacing
      ? ''
      : game.tick(pos, c.mounted, c.speed, c.impact, police.h.level, result === 'fine')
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
    flag(time)
    road.draw(pos, time)
    player.follow(camera, dt)
    if (fight.state.active) {
      camera.translateX(0.75)
      camera.position.y += 0.46
      camera.lookAt(pos.x + 2 * Math.sin(c.yaw), 1.08, pos.z + 2 * Math.cos(c.yaw))
    }
    if (shake) camera.position.y += Math.sin(time * 82) * shake * 0.6
    camera.updateMatrixWorld()
    if (sun.target.position.distanceTo(pos) > 10) {
      sun.position.set(pos.x - 26, 36, pos.z + 56)
      sun.target.position.copy(pos)
      renderer.shadowMap.needsUpdate = true
    }
    lod(
      camera,
      c.first && c.mounted >= 2 && c.mounted <= 4 && camera.aspect > 0.88 && settings.quality > 0,
    )
    hud.update(
      time,
      police.h.level,
      mission.id >= 0 ? undefined : nearby(),
      police.units.filter((u) => u.group.visible).map((u) => u.p),
    )
    if (race.state.active) $('kicker').textContent = h('INNER CIRCLE  /  DUEL', 'इनर सर्कल / रेस')
    race.draw()
    fight.draw()
    $('nitro').style.setProperty('--charge', boost + '%')
    $('hud').classList.toggle('turbo', c.turbo)
    polish(camera, sky, c.turbo, turn)
    const fov =
      (c.first ? 72 : 56) +
      (camera.aspect < 0.75 ? 9 : 0) +
      Math.min(10, Math.abs(c.speed) * 0.27) +
      (c.turbo ? 6 : 0)
    camera.fov += (fov - camera.fov) * Math.min(1, dt * 8)
    camera.updateProjectionMatrix()
    weather.update(camera, sky, settings.quality)
    interior(camera, turn, sky, settings.quality, panels[c.mounted]?.coat ?? panels[3].coat)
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
  // Frame the Inner Circle colonnade on arrival. Steering centres the camera.
  c.yaw += 0.52
  c.pitch = 0.126
  play()
  tick()
  render(0.02)
  if (import.meta.env.DEV && debug)
    Object.assign(window, {
      __delhi: {
        setTime(t: number) {
          sky = t
          render(0.15)
        },
        race,
        fight,
        tick,
        render,
        game,
        player,
        road,
        renderer,
        police,
        board,
        play,
        fx,
        spots,
        keys,
      },
    })
  if (!debug || !location.search.includes('manual')) requestAnimationFrame(frame)
}
