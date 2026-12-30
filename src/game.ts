import { performanceMode } from './core/performance'
import { reactions, moments } from './audio/reactions'
import { route } from './missions/navigate'
import { monsoon, climate, surfaces } from './weather'
import { sound } from './audio'
import './ui/base.css'
import * as T from 'three'
import { traffic } from './traffic'
import { crowd } from './npc'
import { box } from './core/contact'
import { dist, step, cast, offset } from './core/math'
import { detailRange } from './core/model'
import { district } from './world/district'
import { controller } from './player/controller'
import { initial, advance, story, target, bonus } from './missions/story'
import { patrol } from './police'
import { key, load, prefs, restore, snapshot, write } from './save'
import { $, interfaceLayer } from './ui/hud'
import { input } from './ui/input'
import { dialogs } from './ui/dialogs'
export async function start(
  settings: ReturnType<typeof prefs>,
  audio: ReturnType<typeof sound>,
  resume: boolean,
) {
  const maps = await surfaces()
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
  const { walls, ground } = district(scene),
    lod = detailRange(scene)
  const player = await controller(scene, walls),
    { c, pos } = player
  const road = traffic(scene),
    npc = crowd(scene),
    police = patrol(scene, walls)
  const state = initial(),
    hud = interfaceLayer(scene, player, state, settings, police)
  const weather = climate(scene, sun, hemi, ground, renderer, maps)
  const hi = hud.hi
  const fx = reactions(settings, (s) => hud.notify(s, 2.5), audio.context)
  const detect = moments()
  let time = 0,
    playing = false,
    lastSave = 0,
    started = false
  const debug = import.meta.env.DEV && new URLSearchParams(location.search).has('qa')
  const perf = performanceMode(settings, renderer)
  function apply() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    perf.apply()
    c.level = state.level
    audio.volume()
    fx.volume()
    if (!playing && document.getElementById('hud')?.hidden) renderer.render(scene, camera)
  }
  apply()
  window.onresize = () => {
    keys.release()
    apply()
  }
  function save() {
    lastSave = time
    return write(key, snapshot(player, state, time))
  }
  const original = snapshot(player, initial(), 0)
  function depot() {
    if (player.ride()) {
      player.warp({ x: 0, z: 0 })
      player.interact()
    }
    restore(player, { ...original, state })
    police.clear()
    save()
  }
  function home() {
    location.reload()
  }
  function play() {
    $('overlay').hidden = true
    $('hud').hidden = false
    fx.stop()
    audio.start()
    audio.ui()
    playing = true
    state.active = !!story[state.mission]
    started = true
    apply()
  }
  function stop() {
    fx.stop()
    audio.pause()
    playing = false
    keys.release()
    $('hud').hidden = true
  }
  function pause() {
    if (playing) {
      stop()
      save()
      menus.paused()
    } else if (started) play()
  }
  function switchRide(i: number) {
    if (i === c.mounted) {
      play()
      return
    }
    if (police.h.level || (Math.abs(c.speed) > 2 && player.ride())) {
      play()
      hud.notify(hi('Park safely and lose the patrol first.', 'गाड़ी रोकें और पहले पुलिस से बचें।'))
      return
    }
    const here = pos.clone(),
      a = c.heading
    for (let j = 0; j < 8; j++) {
      const angle = a + (Math.PI * (j + 2)) / 4
      const q = offset(here, angle, 3.4)
      if (
        Math.hypot(q.x, q.z) > 146 ||
        cast(here, angle, 4.8, walls, 1) < 4.8 ||
        player.rides.some((r, id) => id !== i && id !== c.mounted && dist(q, r.p) < 3.2)
      )
        continue
      if (player.ride() && !player.interact()) break
      const ride = player.rides[i]
      ride.p.set(q.x, 0, q.z)
      ride.state.heading = a
      player.interact(i)
      play()
      save()
      return
    }
    play()
    hud.notify(hi('Move to an open spot to switch.', 'गाड़ी बदलने के लिए खुली जगह जाएँ।'))
  }
  const menus = dialogs(settings, state, play, switchRide, depot, save, apply, home, fx)
  function enter() {
    if (!player.interact())
      hud.notify(hi('Stop beside a parked ride to board or exit.', 'बैठने या उतरने के लिए गाड़ी के पास रुकें।'), 2)
  }
  function horn() {
    audio.horn()
  }
  const keys = input(player, settings, () => playing, pause, enter, horn)
  window.onblur = () => {
    if (playing && !debug) pause()
  }
  window.onpagehide = () => {
    if (started) save()
  }
  function begin(resume: boolean) {
    const slot = resume && load()
    if (slot) {
      Object.assign(state, slot.state)
      restore(player, slot)
      time = slot.time
    }
    play()
    save()
    if (story[state.mission]) hud.notify(story[state.mission].line[settings.lang], 7)
  }
  function tick() {
    if (!playing) return
    const k = keys.read()
    const vehicles = [
      ...road.cars.map((v, i) => box(v, v.a + (v.dir * Math.PI) / 2, (i % 5) % 2 ? 'auto' : 'suv')),
      ...police.boxes(),
    ]
    player.move(k.up, k.side, k.fast, k.jump, monsoon(time), vehicles)
    time += step

    road.step(time, [pos, ...player.rides.map((r) => r.p)])
    const seen = fx.enabled()
      ? detect(
          player.bounds(),
          pos.y,
          !!player.ride(),
          c.speed,
          c.impact,
          police.h.level,
          vehicles,
          npc.people,
        )
      : undefined
    npc.update(pos, c.speed, road.cars)
    if (c.impact) {
      audio.hit()
    }
    const chase = police.update(player, time)
    if (chase === 'fine') {
      const bill = Math.min(state.cash, 100)
      state.cash -= bill
      hud.notify(hi('Fine ', 'जुर्माना ') + '₹' + bill)
    }
    if (chase === 'escape') hud.notify(hi('Pursuit ended', 'पीछा समाप्त'))
    const tip = bonus(state.mission, c.mounted)
    const event = advance(state, pos, step, c.mounted)
    if (event) audio.ui()
    if (event === 'stop')
      hud.notify(
        hi('Collected  •  Next stop, ', 'सामान मिला  •  अगला पड़ाव ') + target(state).name[settings.lang],
        1.85,
      )
    else if (event) {
      stop()
      menus.milestone(event, tip)
      void fx.play(event === 'timeout' ? 'fail' : 'pass')
    }
    if (seen) void fx.play(seen)
    if (event || time - lastSave >= 6) save()
  }
  function render(dt: number) {
    road.draw(pos, time)
    npc.draw(pos, time)
    player.follow(camera, dt)
    camera.updateMatrixWorld()
    if (sun.target.position.distanceTo(pos) > 10) {
      sun.position.set(pos.x + 38, 51, pos.z - 34)
      sun.target.position.copy(pos)
      renderer.shadowMap.needsUpdate = true
    }
    lod(camera, false, perf.quality())
    weather.update(camera, time, perf.quality())
    audio.tick(
      c.speed,
      c.mounted,
      monsoon(time),
      police.h.level,
      npc.people.filter((n) => dist(pos, n) < 11).length,
    )
    hud.update(camera, time)
    renderer.render(scene, camera)
  }
  let prev = performance.now(),
    acc = step
  function frame(t: number) {
    const dt = Math.max(0, Math.min(0.15, (t - prev) / 1000))
    prev = t
    if (playing) {
      perf.frame(t)
      acc += dt
      while (acc >= step) {
        tick()
        acc -= step
      }
      render(dt)
    }
    requestAnimationFrame(frame)
  }
  if (import.meta.env.DEV && debug) {
    Object.assign(window, {
      __bharat: {
        route,
        begin,
        play,
        save,
        player,
        road,
        police,
        state,
        keys,
        renderer,
        scene,
        tick,
        render,
        target: () => target(state),
        time: () => time,
      },
    })
  }
  if (!debug || !location.search.includes('manual')) begin(resume)
  if (!debug || !location.search.includes('manual')) requestAnimationFrame(frame)
}
