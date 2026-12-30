import { box, sweep } from '../core/contact'
import * as T from 'three'
import { Model, shade } from '../core/model'
import { cast, dist, delta, offset, step, type Wall, type Point } from '../core/math'
import { type Player } from '../player/controller'
import { type sound } from '../audio'
import { type career } from './jobs'
import { $ } from '../ui/hud'
import { type dashboard } from './hud'
import { type reactions } from '../audio/reactions'
const weapons = [
  { name: ['Fists', 'मुक्का'], reach: 2.25, damage: 26, interval: 0.33 },
  { name: ['Cricket bat', 'बल्ला'], reach: 3.2, damage: 51, interval: 0.66 },
  { name: ['Paint pistol', 'पेंट पिस्टल'], reach: 28, damage: 31, interval: 0.25 },
]
const bearing = (a: Point, b: Point) => Math.atan2(b.x - a.x, b.z - a.z)
function rival(scene: T.Scene, i: number) {
  const root = new T.Group(),
    torso = new Model(),
    skin = ['#a36244', '#88462e', '#a75f38', '#8c4629'][i]
  const coat = ['#ad2838', '#ef692b', '#6c4bc3', '#902347'][i]
  torso.cyl(coat, 0, 1.156, 0, 0.236, 0.656, 0.337, 9)
  torso.orb(skin, 0, 1.73, 0.04, 0.201, 0.249, 0.195, true)
  torso.orb('#241c26', 0, 1.87, -0.015, 0.228, 0.176, 0.226, true)
  torso.cyl('#23252c', 0, 1.574, 0.026, 0.207, 0.196, 0.201)
  torso.box('#151520', 0, 1.764, 0.203, 0.334, 0.058, 0.04)
  torso.box('#ffb858', 0, 1.12, 0, 0.57, 0.084, 0.458)
  torso.box('#ffddd1', 0, 1.215, 0, 0.591, 0.031, 0.48)
  torso.cyl('#262734', 0, 0.88, 0, 0.267, 0.13)
  const arms: T.Mesh[] = [],
    legs: T.Mesh[] = []
  for (const s of [-1, 1]) {
    const arm = new Model()
      .cyl(coat, 0, -0.171, 0, 0.112, 0.362, 0.12)
      .cyl(skin, 0, -0.444, 0.077, 0.088, 0.31, 0.092, 7, 0, -0.59)
      .orb('#1e202b', 0, -0.59, 0.176, 0.124, 0.149, 0.127)
      .mesh()
    arm.position.set(s * 0.307, 1.39, 0)
    root.add(arm)
    arms.push(arm)
    const leg = new Model()
      .cyl('#212935', 0, -0.365, 0, 0.113, 0.81, 0.142, 7)
      .box('#111520', 0, -0.735, 0.05, 0.216, 0.202, 0.345)
      .box('#e0ccad', 0, -0.845, 0.054, 0.211, 0.047, 0.34)
      .mesh()
    leg.position.set(0.15 * s, 0.88, 0)
    root.add(leg)
    legs.push(leg)
  }
  const body = torso.mesh()
  root.add(body, shade(1.95, 1.37))
  scene.add(root)
  const hp = new T.Group()
  const bar = new T.Mesh(new T.PlaneGeometry(1.04, 0.072), new T.MeshBasicMaterial({ color: '#ff4730' }))
  const base = new T.Mesh(new T.PlaneGeometry(1.11, 0.127), new T.MeshBasicMaterial({ color: '#1b1b2b' }))
  bar.position.z = 0.009
  hp.add(base, bar)
  hp.position.y = 2.29
  root.add(hp)
  const warning = new T.Mesh(
    new T.RingGeometry(0.81, 0.9, 24).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: '#ff4931' }),
  )
  warning.position.y = 0.06
  root.add(warning)
  root.visible = false
  return {
    root,
    p: root.position,
    arms,
    legs,
    body,
    hp,
    bar,
    warning,
    life: 0,
    maxLife: 100,
    delay: 0,
    wind: 0,
    stun: 0,
    down: 0,
    stride: 0,
  }
}
export function brawl(
  scene: T.Scene,
  walls: Wall[],
  p: Player,
  game: ReturnType<typeof career>,
  hud: ReturnType<typeof dashboard>,
  audio: ReturnType<typeof sound>,
  fx: ReturnType<typeof reactions>,
) {
  const { pos, c, actor } = p,
    { h, tell } = hud
  const crew = Array.from({ length: 4 }, (_, i) => rival(scene, i))
  const bat = new Model()
    .cyl('#201f33', 0, 0, 0, 0.045, 0.44, 0.049)
    .box('#e5b371', 0, 0.51, 0, 0.16, 0.72, 0.078)
    .box('#158c89', 0, 0.31, 0.046, 0.145, 0.17, 0.025)
    .box('#bc4626', 0, 0.64, 0, 0.164, 0.12, 0.082)
    .mesh()
  const gun = new Model()
    .box('#1d2834', 0, 0.139, 0.05, 0.136, 0.59, 0.156)
    .box('#ff8547', 0, 0.219, 0.13, 0.152, 0.414, 0.056)
    .cyl('#36ddf6', 0, 0.458, 0.045, 0.069, 0.092)
    .mesh()
  for (const weapon of [bat, gun]) {
    actor.arms[0].add(weapon)
    weapon.position.set(0, -0.62, 0.126)
    weapon.visible = false
  }
  const trace = new T.Mesh(
    new T.BoxGeometry(0.038, 0.038, 1),
    new T.MeshBasicMaterial({ color: '#63ffff' }),
  )
  scene.add(trace)
  trace.visible = false
  const sparks = Array.from({ length: 12 }, () => {
    const mesh = new T.Mesh(new T.OctahedronGeometry(0.082), new T.MeshBasicMaterial({ color: 0xffbd39 }))
    mesh.visible = false
    scene.add(mesh)
    return mesh
  })
  const state = { active: false, hp: 100, wave: 1, weapon: 0, ammo: 8, combo: 0, best: 0, kos: 0 }
  let wait = 0,
    hit = 0,
    invuln = 0,
    attack = 0,
    guard = 0,
    reload = 0,
    flash = 0,
    chain = 0,
    spawn = 0,
    impact = new T.Vector3(),
    press = false
  const origin = { x: 0, z: 0 }
  function clear() {
    state.active = false
    press = false
    crew.forEach((e) => (e.root.visible = false))
    bat.visible = gun.visible = trace.visible = false
    sparks.forEach((s) => (s.visible = false))
    $('hud').classList.remove('fighting')
    $('battle').hidden = true
    actor.arms[0].rotation.z = 0
    actor.trunk.rotation.set(0, 0, 0)
  }
  function wave() {
    const tier = Math.min(3, game.profile.winsFight)
    if (state.wave === 3)
      tell(h('Final round  ·  Block on red for a parry', 'आख़िरी दौर  ·  लाल घेरा दिखते ही रोकें'), 1800)

    crew.forEach((e, i) => {
      e.maxLife = 100 + tier * (i === 3 ? 39 : 9)
      e.life = i <= state.wave ? e.maxLife : 0
      e.root.scale.setScalar(i === 3 ? 1.18 : 1)
      e.down = e.wind = e.stun = 0
      e.delay = 0.75 + i * 0.5
      e.root.visible = e.life > 0
      e.root.rotation.set(0, 0, 0)
      const a = c.yaw + [-0.37, 0.28, -0.63, 0.65][i]
      const q = offset(pos, a, Math.max(1.7, cast(pos, a, 5 + i * 0.71, walls, 0.6) - 0.35))
      e.p.set(q.x, 0, q.z)
    })
  }
  function start() {
    if (p.ride()) {
      p.ride().state.speed = c.speed = 0
      if (!p.interact()) {
        tell(h('Find open space', 'खुली जगह ढूँढें'))
        return
      }
    }
    const angles = Array.from(
      { length: 16 },
      (_, i) => c.yaw + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 8,
    )
    const free = angles.find((a) => [-0.34, 0, 0.34].every((b) => cast(pos, a + b, 9, walls, 0.5) > 7))
    c.first = false
    c.yaw = c.heading = free ?? c.yaw
    c.pitch = 0.18
    origin.x = pos.x
    origin.z = pos.z
    Object.assign(state, {
      active: true,
      hp: 100,
      wave: 1,
      weapon: 0,
      ammo: 8,
      combo: 0,
      best: 0,
      kos: 0,
    })
    wait = hit = invuln = attack = guard = reload = flash = chain = spawn = 0
    $('hud').classList.add('fighting')
    $('battle').hidden = false
    wave()
    tell(h('Red ring? Tap Block to counter.', 'लाल घेरा दिखते ही रोकें।'), 2000)
    fx.play(4)
  }
  function finish(win: boolean) {
    const prize = win ? 600 + state.best * 25 + Math.min(3, game.profile.winsFight) * 150 : 0
    if (win) {
      game.profile.cash += prize
      game.profile.winsFight++
    }
    game.profile.bestCombo = Math.max(game.profile.bestCombo, state.best)
    game.save()
    clear()
    tell(
      (win ? h('Street champ  +₹', 'विजेता  +₹') + prize : h('Knocked out', 'हार गए')) +
        '   ·   ' +
        state.kos +
        ' KO   ·   ×' +
        state.best,
      4200,
    )
    fx.play(win ? 1 : 2)
  }
  function change() {
    if (!state.active) return
    state.weapon = (state.weapon + 1) % weapons.length
    attack = 0
    wait = Math.max(wait, 0.14)
    audio.ui()
  }
  function tick(fire: boolean, block: boolean) {
    if (!state.active) return

    wait -= step
    hit -= step
    invuln -= step
    attack -= step
    flash -= step
    chain -= step
    if (chain <= 0) state.combo = 0
    if (reload > 0 && (reload -= step) <= 0) state.ammo = 8
    if (dist(pos, origin) > 48) {
      clear()
      tell(h('Left the fight', 'लड़ाई छोड़ दी'))
      return
    }
    const w = weapons[state.weapon],
      ranged = state.weapon === 2
    guard = block ? guard + step : 0
    if (spawn > 0) {
      spawn -= step
      if (spawn <= 0) {
        if (state.wave === 3) {
          finish(true)
          return
        }
        state.wave++
        state.hp = Math.min(100, state.hp + 25)
        wave()
      }
    }
    const solid = [...p.parked(), p.bounds()]
    let enemy: (typeof crew)[number] | undefined,
      score = Infinity
    for (const [index, e] of crew.entries()) {
      if (!e.root.visible) continue
      if (e.life <= 0) {
        e.down += step
        e.root.rotation.x = -Math.min(1.54, e.down * 5)
        e.root.position.y = Math.min(0.22, e.down * 0.7)
        if (e.down > 0.78) e.root.visible = false
        continue
      }
      const d = dist(e.p, pos),
        a = bearing(e.p, pos)
      e.stun -= step
      e.delay -= step
      e.root.rotation.y = a
      if (e.stun <= 0) {
        if (e.wind > 0) {
          e.wind -= step
          if (e.wind <= 0) {
            e.delay = 1.24 + index * 0.11
            if (d < 2.32 && invuln <= 0) {
              if (guard && guard < 0.38) {
                e.stun = 1.25
                e.life = Math.max(1, e.life - 32)
                chain = 1.6
                state.combo++
                audio.strike(false, true)
                hud.banner('counter', h('PARRY', 'पलटवार'), 480)
              } else {
                state.hp -= guard ? 2 : 11 + state.wave + Math.min(game.profile.winsFight, 3) * 2
                hit = 0.26
                invuln = 0.47
                state.combo = 0
                audio.hit()
                if (state.hp <= 0) {
                  finish(false)
                  return
                }
              }
            }
          }
        } else if (d < 1.8 && e.delay <= 0) e.wind = 0.62 - state.wave * 0.05
        else if (d > 1.48) {
          const angle = cast(e.p, a, 1.5, walls, 0.42) < 0.7 ? a + 1.54 : a
          const q = offset(e.p, angle, (2.12 + index * 0.18 + state.wave * 0.28) * step)
          if (
            crew.every(
              (other) =>
                other === e ||
                !other.life ||
                dist(other.p, q) > 0.83 ||
                dist(other.p, q) > dist(other.p, e.p),
            )
          ) {
            e.p.x = q.x
            e.p.z = q.z
            e.stride += step * 10
          }
        }
      }
      const b = box(e.p, 0, 'foot')
      sweep(b, 0, 0, p.near, solid)
      e.p.x = b.x
      e.p.z = b.z
      e.body.rotation.z = e.wind > 0 ? -0.12 : Math.sin(e.stride * 2) * 0.026
      if (d < 2.3 && Math.abs(delta(a + Math.PI, c.yaw)) > 1.7) c.yaw += delta(a + Math.PI, c.yaw) * 0.022
      e.warning.visible = e.wind > 0
      e.arms[0].rotation.x = e.wind > 0 ? -2.46 : e.delay > 1.15 ? -1.41 : -0.63
      e.arms[1].rotation.x = -0.96
      e.legs[0].rotation.x = Math.sin(e.stride) * 0.47
      e.legs[1].rotation.x = -e.legs[0].rotation.x
      e.body.rotation.x = e.stun > 0 ? -0.21 : 0
      e.hp.visible = true
      e.bar.scale.x = e.life / e.maxLife
      e.bar.position.x = (e.life / e.maxLife - 1) * 0.52
      e.hp.rotation.y = c.yaw + Math.PI - a
      const v = d + Math.abs(delta(a + Math.PI, c.yaw)) * 0.55
      if (v < score && d <= w.reach && cast(pos, a + Math.PI, d, walls, 0.1) >= d) {
        score = v
        enemy = e
      }
    }
    if ((fire || press) && wait <= 0 && !block && (!ranged || reload <= 0)) {
      wait = w.interval
      attack = w.interval * 0.8
      audio.strike(ranged, !!enemy)
      if (ranged && --state.ammo === 0) reload = 1.4
      if (enemy) {
        const a = bearing(pos, enemy.p)
        c.heading = a
        if (ranged) c.yaw += delta(a, c.yaw) * 0.32
        enemy.life = Math.max(0, enemy.life - w.damage)
        enemy.stun = ranged ? 0.09 : 0.29
        enemy.wind = 0
        enemy.delay = Math.max(0.32, enemy.delay)
        const q = offset(enemy.p, a, Math.min(cast(enemy.p, a, 0.57, walls, 0.4), ranged ? 0.07 : 0.34))
        enemy.p.x = q.x
        enemy.p.z = q.z
        state.combo++
        chain = 1.6
        state.best = Math.max(state.best, state.combo)
        if (!enemy.life) {
          state.kos++
          enemy.hp.visible = false
          enemy.warning.visible = false
        }
        flash = 0.22
        impact.copy(enemy.p)
        impact.y = 1.36
        if (!crew.some((e) => e.life > 0)) spawn = 1.24
      }
      if (ranged) {
        const q = enemy?.p || offset(pos, c.yaw, w.reach),
          d = dist(q, pos)
        trace.visible = true
        trace.scale.z = d
        trace.position.set((q.x + pos.x) / 2, 1.36, (q.z + pos.z) / 2)
        trace.rotation.y = bearing(pos, q)
      }
    }
    press = false
    if (attack < w.interval * 0.8 - 0.075) trace.visible = false
    const swing = attack > 0 ? Math.sin((Math.PI * attack) / (w.interval * 0.8)) : 0
    actor.trunk.rotation.y = 0.25 * swing
    actor.root.rotation.y = c.heading
    actor.arms[0].rotation.z = state.weapon === 1 ? -0.74 : 0
    actor.arms[0].rotation.x = block ? -2.08 : ranged ? -1.4 - swing * 0.27 : -0.61 - swing * 1.31
    actor.arms[1].rotation.x = block ? -2.09 : -0.79
    bat.visible = state.weapon === 1
    gun.visible = ranged
    bat.rotation.x = 1.08 + swing * 1.64
    bat.rotation.z = 0.75
    gun.rotation.x = Math.PI
    sparks.forEach((s, i) => {
      s.visible = flash > 0
      if (!s.visible) return
      const t = 0.22 - flash
      s.position.set(
        impact.x + Math.cos(i * 2.4) * t * 5,
        impact.y + ((i % 5) - 1) * t * 2.4 - t * t * 13,
        impact.z + Math.sin(i * 2.4) * t * 4,
      )
      s.scale.setScalar(flash * 5)
      s.material.color.setHex(ranged ? 0x34e9fd : 0xffb43b)
    })
  }
  function draw() {
    if (!state.active) return
    $('battle').textContent =
      h('Round ', 'दौर ') +
      state.wave +
      '/3   ·   ♥ ' +
      state.hp +
      '   ·   ' +
      state.kos +
      ' KO' +
      (state.combo > 1 ? '   ×' + state.combo : '')
    $('weapon').textContent =
      weapons[state.weapon].name[document.documentElement.lang === 'hi' ? 1 : 0] +
      (state.weapon === 2 ? ' ' + (reload > 0 ? '…' : state.ammo + '/8') : '') +
      ' ⇄'
    $('attack').textContent = state.weapon === 2 ? h('Fire', 'चलाएँ') : h('Hit', 'वार')
    $('guard').textContent = h('Block', 'रोकें')
    $('battle').style.background = hit > 0 ? '#ad2929' : guard ? '#007a71' : '#152132ee'
  }
  const bodies = () =>
    state.active ? crew.filter((e) => e.life > 0).map((e) => box(e.p, 0, 'foot')) : []
  return {
    bodies,
    state,
    tick,
    draw,
    start,
    clear,
    change,
    tap: () => {
      press = true
    },
    crew,
  }
}
